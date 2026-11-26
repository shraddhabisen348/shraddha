/* ============================================================
   CINEMA SEAT SELECTOR — script.js
   Plain JavaScript (no frameworks, no libraries).

   KEY FUNCTIONS:
     createSeats()   — builds and renders all seat buttons in the grid
     toggleSeat()    — handles click on a seat (select / deselect)
     updateSummary() — recalculates and updates the summary panel
     clearSelection()— deselects every selected seat
   ============================================================ */

"use strict"; // catch common coding mistakes early

/* ----------------------------------------------------------
   CONSTANTS — change these to customise the cinema
   ---------------------------------------------------------- */

/** Price per ticket in Rupees */
const TICKET_PRICE = 200;

/** Row labels (6 rows: A through F) */
const ROWS = ["A", "B", "C", "D", "E", "F"];

/** Number of seats per row */
const SEATS_PER_ROW = 8;

/**
 * Pre-booked seat IDs — these cannot be selected by the user.
 * Format: "<Row><Number>"  e.g. "A3" means Row A, Seat 3.
 * We define exactly 10 booked seats spread across rows.
 */
const BOOKED_SEATS = ["A2", "A7", "B4", "B8", "C1", "C5", "D3", "D6", "E8", "F2"];

/* ----------------------------------------------------------
   STATE — tracks which seats the user has currently selected
   ---------------------------------------------------------- */

/**
 * selectedSeats — a JavaScript Set (like an array but with no duplicates).
 * We add a seat ID when selected, and delete it when deselected.
 */
const selectedSeats = new Set();

/* ----------------------------------------------------------
   createSeats()
   Builds all seat <button> elements and injects them into
   the #seat-grid div. Called once when the page loads.
   ---------------------------------------------------------- */
function createSeats() {
  // Get the container div from the HTML
  const grid = document.getElementById("seat-grid");

  // Loop through each row (A, B, C, D, E, F)
  ROWS.forEach(function (rowLetter) {

    // --- 1. Create the row-label cell (shows the row letter on the left) ---
    const label = document.createElement("div");
    label.classList.add("row-label");
    label.textContent = rowLetter;
    label.setAttribute("aria-hidden", "true"); // screen readers skip decorative labels
    grid.appendChild(label);

    // --- 2. Create each seat button in this row ---
    for (let seatNum = 1; seatNum <= SEATS_PER_ROW; seatNum++) {

      // Build the unique seat ID, e.g. "A1", "A2" … "F8"
      const seatId = rowLetter + seatNum;

      // Check if this seat is in the BOOKED_SEATS list
      const isBooked = BOOKED_SEATS.includes(seatId);

      // Create the <button> element
      const btn = document.createElement("button");
      btn.classList.add("seat");                // base seat style
      btn.setAttribute("data-seat-id", seatId); // store the ID as a data attribute

      if (isBooked) {
        // --- BOOKED seat setup ---
        btn.classList.add("booked");
        btn.disabled = true;                     // HTML disabled: blocks all clicks
        btn.textContent = "✕";                   // visible symbol (not colour alone)
        btn.setAttribute("aria-label", seatId + " booked");
        btn.setAttribute("title", seatId + " — Booked");
      } else {
        // --- AVAILABLE seat setup ---
        btn.classList.add("available");
        btn.textContent = "○";                   // visible symbol for available
        btn.setAttribute("aria-label", seatId + " available");
        btn.setAttribute("title", seatId + " — Click to select");

        // Attach the click handler (only for non-booked seats)
        btn.addEventListener("click", function () {
          toggleSeat(btn, seatId);
        });
      }

      // Add this button to the grid
      grid.appendChild(btn);
    }
  }); // end ROWS.forEach
} // end createSeats()


/* ----------------------------------------------------------
   toggleSeat(btn, seatId)
   Called when a user clicks an available seat.
   Switches the seat between Selected ↔ Available.

   Parameters:
     btn    — the <button> DOM element that was clicked
     seatId — string like "B3"
   ---------------------------------------------------------- */
function toggleSeat(btn, seatId) {

  if (selectedSeats.has(seatId)) {
    // --- DESELECT: seat is already selected, so unselect it ---
    selectedSeats.delete(seatId);       // remove from our tracking set
    btn.classList.remove("selected");   // remove blue style
    btn.classList.add("available");     // restore green style
    btn.textContent = "○";             // restore available symbol
    btn.setAttribute("aria-label", seatId + " available");
    btn.setAttribute("title", seatId + " — Click to select");

  } else {
    // --- SELECT: seat is available, so select it ---
    selectedSeats.add(seatId);          // add to our tracking set
    btn.classList.remove("available");  // remove green style
    btn.classList.add("selected");      // apply blue style
    btn.textContent = "✓";             // show checkmark symbol
    btn.setAttribute("aria-label", seatId + " selected");
    btn.setAttribute("title", seatId + " — Click to deselect");
  }

  // After every toggle, refresh the summary panel
  updateSummary();
} // end toggleSeat()


/* ----------------------------------------------------------
   updateSummary()
   Reads the current selectedSeats set and updates three
   elements in the HTML summary panel:
     #selected-seats-list — comma-separated seat IDs
     #seat-count          — number of seats chosen
     #total-price         — seats × TICKET_PRICE in Rs.
   ---------------------------------------------------------- */
function updateSummary() {

  // Convert the Set to a sorted array for display
  // Sort order: alphabetical then numeric (A1, A5, B2 …)
  const seatsArray = Array.from(selectedSeats).sort(function (a, b) {
    // Compare row letters first, then seat numbers
    if (a[0] !== b[0]) return a[0].localeCompare(b[0]);
    return parseInt(a.slice(1)) - parseInt(b.slice(1));
  });

  const count = seatsArray.length;
  const total = count * TICKET_PRICE;

  // --- Update: seat list ---
  const listEl = document.getElementById("selected-seats-list");
  listEl.textContent = count > 0 ? seatsArray.join(", ") : "No seats selected";

  // --- Update: seat count ---
  document.getElementById("seat-count").textContent = count;

  // --- Update: total price ---
  document.getElementById("total-price").textContent = "Rs. " + total.toLocaleString("en-IN");

} // end updateSummary()


/* ----------------------------------------------------------
   clearSelection()
   Deselects ALL currently selected seats and resets the UI.
   Called by the "Clear Selection" button in the HTML.
   ---------------------------------------------------------- */
function clearSelection() {

  // Loop through every seat ID in the set and reset its button
  selectedSeats.forEach(function (seatId) {

    // Find the button with the matching data-seat-id attribute
    const btn = document.querySelector('[data-seat-id="' + seatId + '"]');

    if (btn) {
      btn.classList.remove("selected");
      btn.classList.add("available");
      btn.textContent = "○";
      btn.setAttribute("aria-label", seatId + " available");
      btn.setAttribute("title", seatId + " — Click to select");
    }
  });

  // Clear the entire Set at once
  selectedSeats.clear();

  // Refresh the summary panel to show 0 seats and Rs. 0
  updateSummary();

} // end clearSelection()


/* ----------------------------------------------------------
   PAGE INITIALISATION
   Run createSeats() when the page has fully loaded.
   Then call updateSummary() once to set the initial "empty" state.
   ---------------------------------------------------------- */
window.addEventListener("DOMContentLoaded", function () {
  createSeats();    // build all seat buttons
  updateSummary();  // set initial summary (no seats selected)
});
