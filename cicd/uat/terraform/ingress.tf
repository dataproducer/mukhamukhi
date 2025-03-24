resource "kubernetes_ingress_v1" "postgrest" {
  metadata {
    name      = "bms-uat"
    namespace = var.namespace
    annotations = {
      "nginx.ingress.kubernetes.io/auth-cache-key"         = "$cookie__oauth2_proxy"
      "nginx.ingress.kubernetes.io/auth-response-headers"  = "x-auth-request-user, x-auth-request-groups, x-auth-request-email, x-auth-request-preferred-username, x-auth-request-access-token, authorization"
      "nginx.ingress.kubernetes.io/auth-signin"            = var.auth_signin_url
      "nginx.ingress.kubernetes.io/auth-url"               = var.auth_url      
      "nginx.ingress.kubernetes.io/server-alias"           = "bms-uat.*"
    }
  }

  spec {
    ingress_class_name = "nginx"

    rule {
      host = "bms-uat.app"
      http {
        path {
          path      = "/"
          path_type = "Prefix"

          backend {
            service {
              name = "bms-uat"
              port {
                number = 8080
              }
            }
          }
        }
      }
    }
  }
}
