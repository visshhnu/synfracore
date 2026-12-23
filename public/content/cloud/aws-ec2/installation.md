# AWS — Getting Started Guide

## Create Your AWS Account

1. Go to **aws.amazon.com** → Create an AWS Account
2. Enter email, password, account name
3. Add payment method (required; choose the **Free** account plan if you only want to learn)
4. Verify phone number
5. Choose Support plan: **Basic (Free)**

**Free Tier (changed in July 2025):** new accounts choose a Free or a Paid account plan and get USD 100 in credits at sign-up, plus up to USD 100 more for completing activities. The Free plan ends after six months or when the credits run out, whichever comes first, and never charges you; some services are always free within monthly limits. The old "750 hours of t2.micro for 12 months" offer applies only to accounts created before the change. Free-plan-eligible instance types include t3.micro, t3.small, t4g.micro and t4g.small (the console marks them). Sources: [AWS Billing: Free Tier](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier.html), [EC2 free tier usage](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html), checked 2026-12-23.

## Install AWS CLI

### macOS
```bash
brew install awscli
aws --version   # aws-cli/2.x.x
```

### Linux
```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
aws --version
```

### Windows
```powershell
winget install Amazon.AWSCLI
aws --version
```

## Configure AWS CLI

### Create IAM User (Don't Use Root Account for CLI)
1. AWS Console → IAM → Users → Create user
2. Username: `cli-admin`
3. Permissions: Attach policies directly → AdministratorAccess (for learning)
4. Security credentials → Create access key → CLI use case
5. Copy Access Key ID and Secret Access Key

```bash
aws configure
# AWS Access Key ID: AKIA...
# AWS Secret Access Key: xxx
# Default region: ap-south-1   (Mumbai — closest to India)
# Default output format: json

# Verify it works
aws sts get-caller-identity
# Returns your account ID and user ARN
```

## Launch Your First EC2 Instance

```bash
# Find the latest Ubuntu 22.04 AMI in ap-south-1
aws ec2 describe-images \
  --owners 099720109477 \
  --filters "Name=name,Values=ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*" \
  --query "sort_by(Images, &CreationDate)[-1].ImageId" \
  --output text

# Create a key pair
aws ec2 create-key-pair --key-name my-key --query 'KeyMaterial' --output text > my-key.pem
chmod 400 my-key.pem

# Launch EC2 (free-plan eligible: t3.micro). The AMI id comes from the
# public SSM parameter, so it is always the current Amazon Linux 2023 image
# for your Region (hard-coded AMI ids differ per Region and go stale).
aws ec2 run-instances \
  --image-id $(aws ssm get-parameter --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 --query Parameter.Value --output text) \
  --count 1 \
  --instance-type t3.micro \
  --key-name my-key \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=my-first-ec2}]'

# Get the public IP
aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=my-first-ec2" \
  --query "Reservations[0].Instances[0].PublicIpAddress" \
  --output text

# SSH to it
ssh -i my-key.pem ubuntu@PUBLIC-IP

# IMPORTANT: Stop it when done (to avoid charges)
aws ec2 stop-instances --instance-ids INSTANCE-ID
```

## Essential AWS CLI Commands

```bash
# EC2
aws ec2 describe-instances --output table
aws ec2 start-instances --instance-ids i-xxx
aws ec2 stop-instances --instance-ids i-xxx
aws ec2 terminate-instances --instance-ids i-xxx

# S3
aws s3 ls                                  # List all buckets
aws s3 ls s3://my-bucket                   # List bucket contents
aws s3 cp file.txt s3://my-bucket/         # Upload file
aws s3 sync ./local-dir s3://my-bucket/    # Sync directory

# Check what's running (and costing money)
aws ec2 describe-instances \
  --filters "Name=instance-state-name,Values=running" \
  --query "Reservations[*].Instances[*].[InstanceId,InstanceType,PublicIpAddress,Tags[?Key=='Name'].Value|[0]]" \
  --output table
```

## Set Up Billing Alerts (Do This Now)

Prevent surprise bills:
1. AWS Console → Billing → Budgets → Create Budget
2. Budget type: Cost budget
3. Amount: $5 (alerts you before spending more than $5)
4. Alert: 80% of budget → your email

## Next Steps

AWS CLI is configured. Go to the **AWS EC2 Fundamentals** section to learn about VPCs, security groups, and the core services.
