import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000"
});
export const registerUser = (user) =>
    API.post("/auth/register", user);

export const loginUser = (user) =>
    API.post("/auth/login", user);

export const getMedicines = (token) =>
    API.get("/medicines", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

export const addMedicine = (medicine, token) =>
    API.post("/medicines", medicine, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

export const updateMedicine = (id, medicine, token) =>
    API.put(`/medicines/${id}`, medicine, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

export const deleteMedicine = (id, token) =>
    API.delete(`/medicines/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

export const markMedicineTaken = (id, token) =>
    API.patch(`/medicines/${id}/taken`, {}, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

export default API;
