resource "kubernetes_ingress_v1" "postgrest" {
  metadata {
    name      = "bms"
    namespace = var.namespace
    annotations = {
      "nginx.ingress.kubernetes.io/auth-cache-key"         = "$cookie__oauth2_proxy"
      "nginx.ingress.kubernetes.io/auth-response-headers"  = "x-auth-request-user, x-auth-request-groups, x-auth-request-email, x-auth-request-preferred-username, x-auth-request-access-token, authorization"
      "nginx.ingress.kubernetes.io/auth-signin"            = var.auth_signin_url
      "nginx.ingress.kubernetes.io/auth-url"               = var.auth_url      
      "nginx.ingress.kubernetes.io/server-alias"           = "bms.*"
    }
  }

  spec {
    ingress_class_name = "nginx"

    rule {
      host = "bms.app"
      http {
        path {
          path      = "/"
          path_type = "Prefix"

          backend {
            service {
              name = "bms"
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

resource "kubernetes_ingress_v1" "bms_landing_public" {
  metadata {
    name      = "bms-landing-public"
    namespace = var.namespace

    annotations = {
      "nginx.ingress.kubernetes.io/server-alias" = "bms.*"
      "nginx.ingress.kubernetes.io/app-root"     = "/landing"
    }
  }

  spec {
    ingress_class_name = "nginx"

    rule {
      host = "bms.app"

      http {
        path {
          path      = "/landing"
          path_type = "Exact"

          backend {
            service {
              name = "bms"
              port {
                number = 8080
              }
            }
          }
        }

        path {
          path      = "/"
          path_type = "Exact"

          backend {
            service {
              name = "bms"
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

