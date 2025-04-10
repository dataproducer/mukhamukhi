terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.77"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6.3"
    }

    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.0.6"
    }

    cloudinit = {
      source  = "hashicorp/cloudinit"
      version = "~> 2.3.5"
    }

    kubernetes = {
      source = "hashicorp/kubernetes"
      version = "2.35.1"
    }    
  }

  required_version = ">= 1.9.8"
}

provider "aws" {
  region = "us-east-1"
  profile = "eos_dev"
}

provider "kubernetes" {
  config_path = "~/.kube/config"
  config_context = "arn:aws:eks:us-east-1:148761654372:cluster/${var.eks_cluster}"
}
