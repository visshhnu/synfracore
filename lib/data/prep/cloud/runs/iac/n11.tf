terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}

provider "aws" {
  region = "ap-south-1"
}

locals {
  subnets = {
    public-a = { cidr = "10.20.0.0/24", az = "ap-south-1a", public = true }
    public-b = { cidr = "10.20.1.0/24", az = "ap-south-1b", public = true }
    app-a    = { cidr = "10.20.10.0/24", az = "ap-south-1a", public = false }
    app-b    = { cidr = "10.20.11.0/24", az = "ap-south-1b", public = false }
  }
}

resource "aws_vpc" "shop" {
  cidr_block           = "10.20.0.0/16"
  enable_dns_hostnames = true
  tags                 = { Name = "shop-vpc" }
}

resource "aws_subnet" "this" {
  for_each                = local.subnets
  vpc_id                  = aws_vpc.shop.id
  cidr_block              = each.value.cidr
  availability_zone       = each.value.az
  map_public_ip_on_launch = each.value.public
  tags                    = { Name = each.key }
}

resource "aws_internet_gateway" "igw" {
  vpc_id = aws_vpc.shop.id
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.shop.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.igw.id
  }
}

resource "aws_route_table_association" "public" {
  for_each       = { for k, s in local.subnets : k => s if s.public }
  subnet_id      = aws_subnet.this[each.key].id
  route_table_id = aws_route_table.public.id
}

output "subnet_ids" {
  value = { for k, s in aws_subnet.this : k => s.id }
}
