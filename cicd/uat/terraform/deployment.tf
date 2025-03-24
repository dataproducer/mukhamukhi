resource "kubernetes_deployment" "bms-uat" {
  metadata {
    name      = "bms-uat"
    namespace = var.namespace
    labels = {
      app = "bms-uat"
    }
  }

  spec {
    replicas = var.replicas

    selector {
      match_labels = {
        app = "bms-uat"
      }
    }

    template {
      metadata {
        labels = {
          app = "bms-uat"
        }
      }

      spec {
        container {
          name  = "bms-uat"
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
        }
      }
    }
  }
}
