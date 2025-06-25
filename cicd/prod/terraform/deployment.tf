resource "kubernetes_deployment" "bms" {
  metadata {
    name      = "bms"
    namespace = var.namespace
    labels = {
      app = "bms"
    }
  }

  spec {
    replicas = var.replicas

    selector {
      match_labels = {
        app = "bms"
      }
    }

    template {
      metadata {
        labels = {
          app = "bms"
        }
      }

      spec {
        container {
          name  = "bms"
          image = var.image
          port {
            container_port = 8080
          }

          liveness_probe {
            http_get {
              path = "/health"
              port = 8080
            }
            initial_delay_seconds = 10
            period_seconds        = 20
          }

          resources {
            requests = {
              cpu    = var.cpu_request
              memory = var.memory_request
            }
          }
          
          env {
            name = "OAUTH2_PROXY_URL"
            value_from {
              config_map_key_ref {
                name = "bms-config"
                key  = "OAUTH2_PROXY_URL"
              }
            }
          }

          env {
            name = "COGNITO_DOMAIN"
            value_from {
              config_map_key_ref {
                name = "bms-config"
                key  = "COGNITO_DOMAIN"
              }
            }
          }

          env {
            name = "COGNITO_CLIENT_ID"
            value_from {
              config_map_key_ref {
                name = "bms-config"
                key  = "COGNITO_CLIENT_ID"
              }
            }
          }

          env {
            name = "FINAL_LOGOUT_URI"
            value_from {
              config_map_key_ref {
                name = "bms-config"
                key  = "FINAL_LOGOUT_URI"
              }
            }
          }

          env {
            name = "LOG_LEVEL"
            value_from {
              config_map_key_ref {
                name = "bms-config"
                key  = "LOG_LEVEL"
              }
            }
          }          
        }
      }
    }
  }
}
