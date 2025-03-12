#!/bin/bash

# fail on any error
set -eu

# Change directory to Terraform directory
cd ../terraform

# initialize terraform
terraform init

# # apply terraform
terraform apply -auto-approve

# destroy terraform
# terraform destroy -auto-approve

# Restart the deployment to pull a new Docker image from ECR
kubectl rollout restart deployment $K8S_DEPLOYMENT -n $K8S_NAMESPACE
