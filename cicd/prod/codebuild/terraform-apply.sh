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
# terraform apply -auto-approve -var="image=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$REPO:$SHORT_COMMIT_ID"
# terraform plan -var="image=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$REPO:$SHORT_COMMIT_ID"

# apply terraform
if [ "${TERRAFORM_APPROVE:-false}" = "true" ]; then
    terraform apply -auto-approve -var="image=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$REPO:$SHORT_COMMIT_ID"
else
    terraform plan -var="image=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$REPO:$SHORT_COMMIT_ID"
fi