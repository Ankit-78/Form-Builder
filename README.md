# 📝 Dynamic Form Builder – upliance.ai Assignment

A **React + Redux + TypeScript** powered **dynamic form builder** that lets users create, configure, and preview custom forms with validation rules and derived fields — all stored in `localStorage`.  
Built as part of the **upliance.ai Associate Software Developer** assignment.

---

## 🚀 Features

### **Form Builder (/create)**
- Add fields of types: `Text`, `Number`, `Textarea`, `Select`, `Radio`, `Checkbox`, `Date`
- Configure each field with:
  - Label
  - Required toggle
  - Default value
  - Validation rules: 
    - Required (Not Empty)  
    - Min/Max Length (customizable)  
    - Email format  
    - Password rule (min 8 chars, must contain a number)  
- Create **Derived Fields**:
  - Auto-computed values based on parent fields
  - Example: Age derived from Date of Birth
- Reorder or delete fields
- Save form configuration to **localStorage**

### **Preview (/preview)**
- Render the form as an **end user**
- Validate inputs live and show error messages
- Auto-update derived fields when parents change

### **My Forms (/myforms)**
- View all saved forms
- See form name and creation date
- Open any saved form in preview mode

---

## 🛠️ Tech Stack
- **React 18**
- **TypeScript**
- **Redux Toolkit**
- **Material UI (MUI)**
- **UUID** (unique IDs for fields)
- **Day.js** (date handling)
- **localStorage** (persistence)

---

## 📦 Installation & Running Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/form-builder.git
   cd form-builder
