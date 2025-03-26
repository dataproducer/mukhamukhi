resource "kubernetes_deployment" "bms" {
  metadata {
    name      = "bms"
    namespace = var.namespace
    labels = {
      app = "bms"
    }

    annotations = {
      "change-cause" = "Redeploy ${timestamp()}"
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

        annotations = {
          "change-cause" = "Redeploy ${timestamp()}"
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
        }
      }
    }
  }
}