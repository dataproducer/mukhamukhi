# add Kubernetes kube config context. Used by Terraform Kubernetes provider
aws eks update-kubeconfig --region $AWS_REGION --name $AWS_EKS --profile eos_prod

# install kubectl
cat /etc/os-release
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
chmod +x kubectl
sudo mv kubectl /usr/local/bin/
kubectl version --client
kubectl config get-contexts
