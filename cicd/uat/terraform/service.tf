resource "kubernetes_service" "bms-uat" {
  metadata {
    name      = var.service_name
    namespace = var.namespace
    labels = {
      app = "bms-uat"
    }
  }

  spec {
    port {
      port       = var.port
      target_port = var.target_port
      protocol   = "TCP"
    }

    selector = {
      app = "bms-uat"
    }

    type = var.service_type
  }
}
