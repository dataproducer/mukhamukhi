variable "namespace" {
  description = "The namespace for the deployment"
  type        = string
}

variable "replicas" {
  description = "Number of replicas"
  type        = number
}

variable "image" {
  description = "The Docker image for the application"
  type        = string
}

variable "cpu_request" {
  description = "The CPU request for the container"
  type        = string
}

variable "memory_request" {
  description = "The memory request for the container"
  type        = string
}

variable "service_name" {
  description = "The name of the service"
  type        = string
}

variable "port" {
  description = "The port exposed by the service"
  type        = number
}

variable "target_port" {
  description = "The target port on the container"
  type        = number
}

variable "service_type" {
  description = "The type of the service (e.g., ClusterIP, LoadBalancer)"
  type        = string
}

variable "auth_url" {
  description = "The URL for the auth proxy"
  type        = string
}

variable "auth_signin_url" {
  description = "The signin URL for the auth proxy"
  type        = string
}

variable "eks_cluster" {
  type = string
}