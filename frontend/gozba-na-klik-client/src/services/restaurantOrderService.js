import { API_BASE_URL } from "../api";

export const getOrders = async (operatorUserId) => {
  const response = await fetch(
    `${API_BASE_URL}/Orders/operator/${operatorUserId}`,
  );

  if (!response.ok) {
    throw new Error("Greška pri učitavanju porudžbina.");
  }

  return response.json();
};

const updateStatus = async (orderId, operatorUserId, status) => {
  const response = await fetch(`${API_BASE_URL}/Orders/${orderId}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ operatorUserId, status }),
  });

  if (!response.ok) {
    throw new Error("Greška pri promeni statusa porudžbine.");
  }
};

export const acceptOrder = (orderId, operatorUserId) =>
  updateStatus(orderId, operatorUserId, "InPreparation");

export const rejectOrder = (orderId, operatorUserId) =>
  updateStatus(orderId, operatorUserId, "Rejected");

export const completeOrder = (orderId, operatorUserId) =>
  updateStatus(orderId, operatorUserId, "Completed");

export const updateOrderStatus = (orderId, operatorUserId, newStatus) =>
  updateStatus(orderId, operatorUserId, newStatus);
