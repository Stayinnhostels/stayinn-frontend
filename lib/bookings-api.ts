import { apiFetch } from "@/lib/api/client";
import { loadSession } from "@/lib/auth-session";
import type { DisplayCurrency } from "@/lib/currency";
import type { MarketingRoom } from "@/lib/rooms-api";

export type BookingContact = {
  name: string;
  phone: string | null;
  whatsapp: string | null;
  whatsapp_url: string | null;
};

export type BookingResult = {
  id: string;
  room_id: string;
  room_title: string | null;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  seats_booked: number;
  stay_unit?: "month" | "night";
  nights?: number | null;
  months: number;
  months_paid_upfront?: number | null;
  amount_paid_upfront?: number;
  amount_outstanding?: number;
  security_status?: string;
  security_amount?: number | null;
  move_in: string;
  check_out: string;
  price_per_seat: number;
  total_amount: number;
  original_total?: number | null;
  discount_amount?: number | null;
  coupon_code?: string | null;
  currency?: DisplayCurrency;
  status: string;
};

export type CreateBookingInput = {
  room_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  seats_booked: number;
  stay_unit?: "month" | "night";
  months?: number;
  nights?: number;
  months_to_pay?: number;
  move_in: string;
  notes?: string;
  coupon_code?: string;
  currency?: DisplayCurrency;
  /** Beds picked on the room seat map, e.g. "Bed 1, Bed 3" (count must equal seats_booked). */
  seat_label?: string;
  guest_cnic?: string;
  resident_type?: "student" | "employee";
};

type CreateBookingResponse = {
  success: boolean;
  message?: string;
  booking: BookingResult;
  room: MarketingRoom & { price_per_night?: number };
  contact: BookingContact;
};

export async function createBookingApi(input: CreateBookingInput) {
  const token = loadSession()?.token;
  const data = await apiFetch<CreateBookingResponse>("/api/v1/bookings", {
    method: "POST",
    body: JSON.stringify(input),
    token,
  });
  if (!data.success || !data.booking) {
    throw new Error(data.message ?? "Booking failed");
  }
  return data;
}
