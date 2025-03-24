terraform {
  backend "s3" {
    bucket         = "eos-terraform-state-prod"
    key            = "eos-app/prod/eos-client/terraform.tfstate"             
    region         = "us-east-1"                             
    encrypt        = true     
    profile        = "eos_prod"                               
  }
}