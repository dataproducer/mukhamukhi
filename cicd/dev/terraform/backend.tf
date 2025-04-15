terraform {
  backend "s3" {
    bucket         = "eos-terraform-state-dev02" 
    key            = "eos-app/eos-client/terraform.tfstate"             
    region         = "us-east-1"                             
    encrypt        = true     
    profile        = "cicd-admin"                               
  }
}
