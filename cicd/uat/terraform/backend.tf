terraform {
  backend "s3" {
    bucket         = "eos-terraform-state-app"
    key            = "eos-app/uat/eos-client/terraform.tfstate"             
    region         = "us-east-1"                             
    encrypt        = true     
    profile        = "cicd-admin"                               
  }
}
