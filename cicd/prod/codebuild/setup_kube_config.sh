# login into dev ECR and pull image using provided tag
aws ecr get-login-password --region $AWS_REGION --profile eos_prod | docker login --username AWS --password-stdin 148761654372.dkr.ecr.us-east-1.amazonaws.com
docker push 724772061878.dkr.ecr.us-east-1.amazonaws.com/eos-client:$EOS_CLIENT_IMAGE_TAG

# add Kubernetes kube config context. Used by Terraform Kubernetes provider
aws eks update-kubeconfig --region $AWS_REGION --name $AWS_EKS --profile eos_prod

# install kubectl
cat /etc/os-release
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
chmod +x kubectl
sudo mv kubectl /usr/local/bin/
kubectl version --client
kubectl config get-contexts
