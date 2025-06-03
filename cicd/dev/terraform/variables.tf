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

variable "configmap_name" {
  description = "Name of the ConfigMap"
  type        = string
  default     = "bms-config"
}

variable "namespace" {
  description = "Namespace to create the ConfigMap in"
  type        = string
  default     = "app"
}

variable "oauth2_proxy_url" {
  description = "URL of the OAuth2 Proxy"
  type        = string
}

variable "cognito_domain" {
  description = "Cognito domain URL"
  type        = string
}

variable "cognito_client_id" {
  description = "Cognito client ID"
  type        = string
}

variable "final_logout_uri" {
  description = "URI to redirect to after logout"
  type        = string
}
