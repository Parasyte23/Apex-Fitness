// Inside js/main.js

// You don't even need to store them in variables here.
// Just importing the files is enough to run the code inside them 

// 1. Initialize State
import "./core/state.js";

// 2. Load Core Utilities
import "./core/utilis.js";

// 3. Load UI and attach window globals (openModal, etc.)
import "./components/ui.js";

// 4. Load ID Card and attach window globals (flipIdCard)
import "./components/idCard.js";

// 5. Load the rest of the components
import "./components/auth.js";
import "./components/aiChat.js";
import "./pages/admin.js";
// import "./components/paymentUi.js";

console.log("Apex Fitness Frontend Modules Loaded Successfully");