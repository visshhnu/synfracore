terraform {
  required_version = ">= 1.10"
  required_providers {
    azurerm = { source = "hashicorp/azurerm", version = "~> 5.0" }
  }
}

variable "subscription_id" {
  type = string
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

resource "azurerm_resource_group" "app" {
  name     = "rg-orders-dev-cin"
  location = "centralindia"
}

# A user-assigned identity: its own lifecycle, reusable by several apps.
resource "azurerm_user_assigned_identity" "orders" {
  name                = "id-orders-dev"
  resource_group_name = azurerm_resource_group.app.name
  location            = azurerm_resource_group.app.location
}

# Least privilege: Reader on ONE resource group, not the subscription.
resource "azurerm_role_assignment" "orders_reader" {
  scope                = azurerm_resource_group.app.id
  role_definition_name = "Reader"
  principal_id         = azurerm_user_assigned_identity.orders.principal_id
  principal_type       = "ServicePrincipal"
}
