namespace = "app"
replicas = 1
# image = "148761654372.dkr.ecr.us-east-1.amazonaws.com/eos-client:latest"
cpu_request = "100m"
memory_request = "128Mi"
service_name = "bms"
port = 8080
target_port = 8080
service_type = "ClusterIP"
auth_url = "https://oauth2-proxy.analytics-dev.eose.com/oauth2/auth"
auth_signin_url = "https://oauth2-proxy.analytics-dev.eose.com/oauth2/start?rd=https://$host$escaped_request_uri"
eks_cluster = "eks-eos-dev-002"
