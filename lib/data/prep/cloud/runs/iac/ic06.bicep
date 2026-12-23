@description('Environment name')
@allowed([
  'dev'
  'prod'
])
param env string = 'dev'

param location string = resourceGroup().location

resource reports 'Microsoft.Storage/storageAccounts@2025-01-01' = {
  name: 'stsynfrareports${env}'
  location: location
  sku: {
    name: 'Standard_ZRS'
  }
  kind: 'StorageV2'
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
  tags: {
    env: env
    'cost-center': 'CC-104'
  }
}

output storageAccountId string = reports.id
