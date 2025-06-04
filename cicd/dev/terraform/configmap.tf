resource "kubernetes_config_map" "bms_config" {
  metadata {
    name      = var.configmap_name
    namespace = var.namespace
  }

  data = {
    OAUTH2_PROXY_URL  = var.oauth2_proxy_url
    COGNITO_DOMAIN    = var.cognito_domain
    COGNITO_CLIENT_ID = var.cognito_client_id
    FINAL_LOGOUT_URI  = var.final_logout_uri
    LOG_LEVEL         = var.log_level
  }
}
