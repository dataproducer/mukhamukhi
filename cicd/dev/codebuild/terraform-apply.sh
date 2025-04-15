#!/bin/bash

if [ -z "$1" ]; then
  echo "Error: No commit ID provided."
  exit -1
fi

SHORT_COMMIT_ID=$1
echo
echo "-------------------------------------------"
echo "Using commit ID: $SHORT_COMMIT_ID"
echo "-------------------------------------------"
echo 

# fail on any error
set -eu

# Change directory to Terraform directory
cd ../terraform

ls -ltr

# initialize terraform
if [ "${DEV_ENV}" = "dev-001" ]; then
  echo
  echo "-------------------------------------------"
  echo "Running terraform init for dev-001:"
  terraform init -backend-config=./backend-config-dev-001.tfvar
  echo "-------------------------------------------"
  echo 

elif [ "${DEV_ENV}" = "dev-002" ]; then
  echo
  echo "-------------------------------------------"
  echo "Running terraform init for dev-002:"
  terraform init -backend-config=./backend-config-dev-002.tfvar
  echo "-------------------------------------------"
  echo 
else
  echo
  echo "-------------------------------------------"
  echo "Please, provide correct value in DEV_ENV environmental variable"
  echo "-------------------------------------------"
  echo 
  exit 1
fi

echo
echo "-------------------------------------------"
echo "Using Terraform S3 bucket:"
grep '"bucket"' .terraform/terraform.tfstate
echo "-------------------------------------------"
echo 

# # apply terraform
if [ "${TERRAFORM_APPROVE:-false}" = "true" ]; then
    if [ "${DEV_ENV}" = "dev-001" ]; then
      echo
      echo "-------------------------------------------"
      echo "Running terraform apply for dev-001:"
      terraform apply -auto-approve -var="image=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_DEFAULT_REGION.amazonaws.com/$REPO:$SHORT_COMMIT_ID" -var-file="./terraform-dev-001.tfvars"
      echo "-------------------------------------------"
      echo 
    elif [ "${DEV_ENV}" = "dev-002" ]; then
      echo
      echo "-------------------------------------------"
      echo "Running terraform apply for dev-002:"
      terraform apply -auto-approve -var="image=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_DEFAULT_REGION.amazonaws.com/$REPO:$SHORT_COMMIT_ID" -var-file="./terraform-dev-002.tfvars"
      echo "-------------------------------------------"
      echo 
    else
      echo
      echo "-------------------------------------------"
      echo "Please, provide correct value in DEV_ENV environmental variable"
      echo "-------------------------------------------"
      echo 
      exit 1
    fi
else
    if [ "${DEV_ENV}" = "dev-001" ]; then
      echo
      echo "-------------------------------------------"
      echo "Running terraform apply for dev-001:"
      terraform plan -var="image=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_DEFAULT_REGION.amazonaws.com/$REPO:$SHORT_COMMIT_ID" -var-file="./terraform-dev-001.tfvars"
      echo "-------------------------------------------"
      echo 
    elif [ "${DEV_ENV}" = "dev-002" ]; then
      echo
      echo "-------------------------------------------"
      echo "Running terraform apply for dev-002:"
      terraform plan -var="image=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_DEFAULT_REGION.amazonaws.com/$REPO:$SHORT_COMMIT_ID" -var-file="./terraform-dev-002.tfvars"
      echo "-------------------------------------------"
      echo 
    else
      echo
      echo "-------------------------------------------"
      echo "Please, provide correct value in DEV_ENV environmental variable"
      echo "-------------------------------------------"
      echo 
      exit 1
    fi
fi
