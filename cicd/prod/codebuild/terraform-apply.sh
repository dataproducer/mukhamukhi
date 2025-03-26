#!/bin/bash

# fail on any error
set -eu

# Change directory to Terraform directory
cd ../terraform

# initialize terraform
terraform init

# # terraform plan
terraform plan -var="image=724772061878.dkr.ecr.us-east-1.amazonaws.com/$REPO:$IMAGE_TAG"

# # apply terraform
# terraform apply -auto-approve -var="image=724772061878.dkr.ecr.us-east-1.amazonaws.com/$REPO:$IMAGE_TAG"

