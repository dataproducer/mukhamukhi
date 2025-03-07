#!/bin/bash

# fail on any error
set -eu

# Change directory to Terraform directory
cd ../terraform

# initialize terraform
terraform init

# # apply terraform
terraform apply -var="db_password=${DB_PASSWORD}" -auto-approve

# destroy terraform
# terraform destroy -auto-approve