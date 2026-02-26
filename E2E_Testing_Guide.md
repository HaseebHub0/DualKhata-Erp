# DualKhata ERP - End-to-End (E2E) Testing Guide

Follow this guide step-by-step to verify that all modules are working correctly and data is flowing seamlessly across the system.

---

## 🏗️ Phase 1: Foundation & HRM (Setup)
*Goal: Ensure the system has basic organizational data.*

- [ ] **HR Settings**: Go to **HRM > HR Settings**.
    - [ ] Create a new **Department** (e.g., "Sales").
    - [ ] Create a new **Designation** (e.g., "Sales Associate").
    - [ ] Add a **Salary Component** (e.g., "Medical Allowance").
- [ ] **Employee Management**: Go to **HRM > Employee Directory**.
    - [ ] Click **"Add New Employee"**.
    - [ ] Fill in mandatory fields (Name, CNIC, Phone, Email, Dept, Desig). 
    - [ ] *Optional:* Leave "Father Name" or "Address" empty to test flexibility.
    - [ ] Save and verify the employee appears in the grid/list.
- [ ] **Profile View**: Click **"Profile"** on the new employee.
    - [ ] Verify all details are displayed correctly.
    - [ ] Click **"Edit"** from within the profile to ensure it opens the form.

---

## 📦 Phase 2: Inventory & Products (Stock)
*Goal: Prepare products for sale.*

- [ ] **Category & Warehouses**: Go to **Inventory > Settings**.
    - [ ] Create a **Category** (e.g., "Electronics").
    - [ ] Create a **Warehouse** (e.g., "Main Store").
- [ ] **Initial Stock**: Go to **Inventory > Stock Adjustments**.
    - [ ] Click **"New Adjustment"**.
    - [ ] Select your Product.
    - [ ] Add quantity (e.g. 500).
    - [ ] Save and verify the product now shows stock in **Inventory > Products**.

---

## 🛒 Phase 3: POS & Sales (Transactions)
*Goal: Test the most critical revenue-generating flow.*

- [ ] **POS Dashboard**: Go to **POS**.
    - [ ] **Search**: Type the name of the product you just created.
    - [ ] **Cart**: Click the product to add it to the cart.
    - [ ] **Quantity**: Increase and decrease quantity in the cart.
    - [ ] **Payment**: Click **"Checkout"**.
        - [ ] Enter "Amount Received".
        - [ ] Click **"Complete Sale"**.
- [ ] **Verification**: 
    - [ ] Ensure the transaction completes without a "White Screen" or "Maximum Update Depth" error.
    - [ ] Verify the stock level of the product has decreased in the Inventory.

---

## 💰 Phase 4: Finance & Ledgers (Accounting)
*Goal: Verify financial impact of the sale.*

- [ ] **Chart of Accounts**: Go to **Finance > Chart of Accounts**.
    - [ ] Verify that accounts load correctly (no `accounts.filter` errors).
- [ ] **Account Balance**: Check the **"Cash Account"** or **"Sales Revenue"** account.
    - [ ] Verify that the balance has increased by the sale amount.
- [ ] **General Ledger**: 
    - [ ] Check for a new automated entry corresponding to your POS transaction.

---

## 📊 Phase 5: Reports & Dashboard (Analytics)
*Goal: View the final performance data.*

- [ ] **Main Dashboard**: Go to **Dashboard**.
    - [ ] Verify that the **Total Sales** or **Today's Revenue** widget reflects your sale.
- [ ] **Sales Report**: Go to **Reports > Sales Report**.
    - [ ] Filter by "Today" and verify your transaction is listed.

---

> [!IMPORTANT]
> If you encounter any error at any step, please take a screenshot or copy the error code and let me know immediately!
