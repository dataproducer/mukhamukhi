resource "kubernetes_service" "bms" {
  metadata {
    name      = var.service_name
    namespace = var.namespace
    labels = {
      app = "bms"
    }
  }

  spec {
    port {
      port       = var.port
      target_port = var.target_port
      protocol   = "TCP"
    }

    selector = {
      app = "bms"
    }

    type = var.service_type
  }
}
