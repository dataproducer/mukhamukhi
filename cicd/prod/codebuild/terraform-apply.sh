#!/bin/bash

# fail on any error
set -eu

# Change directory to Terraform directory
cd ../terraform

# initialize terraform
terraform init

# # terraform plan
terraform plan -auto-approve -var="image=724772061878.dkr.ecr.us-east-1.amazonaws.com/eos-client:$EOS_CLIENT_IMAGE_TAG"

# # apply terraform
# terraform apply -auto-approve -var="image=724772061878.dkr.ecr.us-east-1.amazonaws.com/eos-client:$EOS_CLIENT_IMAGE_TAG"

# Restart the deployment to pull a new Docker image from ECR
# kubectl rollout restart deployment $K8S_DEPLOYMENT -n $K8S_NAMESPACE
