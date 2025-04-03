#!/bin/bash

if [ -z "$1" ]; then
  echo "Error: No commit ID provided."
  exit -1
fi

SHORT_COMMIT_ID=$1
echo "Using commit ID: $SHORT_COMMIT_ID"

# fail on any error
set -eu

# Change directory to Terraform directory
cd ../terraform

# initialize terraform
terraform init

# # apply terraform
# terraform plan -var="image=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$REPO:$SHORT_COMMIT_ID"
terraform apply -auto-approve -var="image=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$REPO:$SHORT_COMMIT_ID"
 

