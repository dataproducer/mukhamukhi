#!/bin/bash

# fail on any error
set -eu

# configure named profile
aws configure set aws_access_key_id $AWS_ACCESS_KEY_ID --profile "cicd-admin"
aws configure set aws_secret_access_key $AWS_SECRET_ACCESS_KEY --profile "cicd-admin"
aws configure set region $AWS_REGION --profile "cicd-admin"

# verify that profile is configured
aws configure list --profile "cicd-admin"

# add Kubernetes kube config context. Used by Terraform Kubernetes provider
aws eks update-kubeconfig --region $AWS_REGION --name $AWS_EKS --profile cicd-admin

# install kubectl
cat /etc/os-release
sudo yum install -y kubectl
kubectl version --client
kubectl get nodes



