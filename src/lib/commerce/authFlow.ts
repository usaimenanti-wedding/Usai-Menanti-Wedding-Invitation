import type { Order } from "./client";
export function orderAuthMode(order: Pick<Order, "claimed" | "requiresLogin">): "login" | "register" {
  return order.claimed || order.requiresLogin ? "login" : "register";
}
