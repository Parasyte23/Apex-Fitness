// 1. Import what this file needs at the very top
import { showToast } from "../core/utilis.js";
import { closeModal } from "./ui.js"
import { membersDatabase , setCurrentIdCardMember } from "../core/state.js";
import { renderIdCardState } from "./idCard.js";

export let authSession = {
  isLoggedIn: false,
  role: null, // 'member' or 'admin'
  user: null
};

const DUMMY_MEMBER = {
  id: 'APEX-DEMO',
  memberId: 'APEX-DEMO',
  name: 'Guest Member (Demo)',
  plan: 'Pro Fitness (₹2,499/mo)',
  daysRemaining: 30,
  status: 'PAID',
  amountDue: 0,
  dueDate: 'Demo Pass',
  barcodeOverride: false
};

// NEW: Global variable to remember which plan the user clicked on the pricing page
export let chosenPlan = "Basic Pass"; 

export function startCheckout(planName) {
    chosenPlan = planName;
    
    // Auto-select the dropdown in the registration modal if it exists
    const tierDropdown = document.getElementById('reg-tier');
    if (tierDropdown) {
        tierDropdown.value = planName;
    }
    
    openModal('registerModal'); 
}

/* DUAL AUTHENTICATION & REGISTERED USER LOGIN SYSTEM */
export async function handleMemberLogin() {
  const emailInput = document.getElementById('member-email-input').value.trim().toLowerCase();
  const passInput = document.getElementById('member-password-input').value.trim();

  // Basic Validation
  if (!emailInput || !passInput) {
    showToast('Please enter Member Email and Password.', 'danger');
    return;
  }

  try {
    // 2. Send the POST request to your Node.js backend
    const response = await fetch('https://apex-fitness-6g0g.onrender.com/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email: emailInput, password: passInput })
        });

        const data = await response.json();

        // 3. Handle the response
        if(response.ok) {
          // Map the backend data to match what our frontend UI expects
          const loggedInMember = {
              id: data.member.id,
              memberId: data.member.memberId, // <-- Make sure this line is here
              name: data.member.name,
              email: data.member.email,
              plan: data.member.planTier,
              daysRemaining: data.member.daysRemaining,
              status: data.member.daysRemaining > 0 ? 'PAID' : 'EXPIRED',
              amountDue: 0.00,
              dueDate: `${data.member.daysRemaining} Days`,
              barcodeOverride: !data.member.barcodeActive
            };

          // Save the token and user data to the browser's hard drive
          localStorage.setItem('apex_token' , data.token);
          localStorage.setItem('apex_user' , JSON.stringify(loggedInMember));

          // Safely update the Global State and re-render the ID Card
          setCurrentIdCardMember(loggedInMember);
          renderIdCardState(loggedInMember);

          // Close the modal and show success toast
          closeModal('memberAuthModal');
          showToast(`🔑 Welcome back, ${loggedInMember.name}! Digital Barcode Loaded.`, 'success');
          
        // clearning Inputs For Sequrity
          document.getElementById('member-email-input').value = '';
          document.getElementById('member-password-input').value = '';

        } else {
          showToast(`Error : ${data.message}` , 'danger');
        }

        
    } catch (error) {
      console.error("Login Network Error : " , error);
      showToast('failed To Connect To The Server. Is Backend Running ?' , 'danger');
    }
}

// New Function For Session Restoration
// Replace the existing function in auth.js with this:
export async function checkPersistedSession() {
    const savedToken = localStorage.getItem('apex_token');

    // If no token exists, render the dummy demo barcode card instead of leaving it blank
    if (!savedToken) {
        renderIdCardState(DUMMY_MEMBER);
        return;
    }

    try {
        // 1. Ask the backend for fresh data using the token
        const response = await fetch('https://apex-fitness-6g0g.onrender.com/api/auth/me', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${savedToken}`
            }
        });

        if (response.ok) {
            // 2. Token is valid! Map the fresh data to our UI format
            const freshData = await response.json();
            
            const loggedInMember = {
                memberId: freshData.memberId, // <-- Add this
                id: freshData._id,
                name: freshData.name,
                email: freshData.email,
                plan: freshData.plan, 
                // NOTE: Add your real logic for daysRemaining based on your schema
                daysRemaining: freshData.daysRemaining || 30, 
                status: 'PAID',
                amountDue: 0.00,
                dueDate: '30 Days', 
                barcodeOverride: false
            };

            // 3. Restore Auth State
            authSession.isLoggedIn = true;
            authSession.role = 'member';
            authSession.user = loggedInMember;

            // 4. Overwrite local storage with the freshest data
            localStorage.setItem('apex_user', JSON.stringify(loggedInMember));

            // 5. Render the ID Card and UI
            setCurrentIdCardMember(loggedInMember);
            renderIdCardState(loggedInMember);
            
            if(typeof updateNavAuthUI === 'function') updateNavAuthUI();

        } else {
            // Token is expired, invalid, or revoked (e.g., 401 or 403 error)
            console.warn("Session expired or invalid. Logging out.");
            handleLogout(); // This will wipe localStorage and reset the UI
        }
    } catch (error) {
        console.error("Network error verifying session on startup:", error);
        // We don't call handleLogout() here because if your backend is just 
        // temporarily restarting, we don't want to force the user to log back in later.
    }
}


export async function handleAdminLogin() {
  const emailInput = document.getElementById('admin-email-input').value.trim();
  const passInput = document.getElementById('admin-password-input').value.trim();

  // Temporary hardcoded admin check (until we build a backend Admin database)
  if (!emailInput || !passInput) {
    showToast("Please Enter Admin Email And Password." , "danger");
    return;
  }

  try {
    const response = await fetch('https://apex-fitness-6g0g.onrender.com/api/auth/admin/login' , {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailInput, password: passInput })
    });

    const data = await response.json();

    if(response.ok) {
      // Securely save the Admin token
      localStorage.setItem('apex_token' , data.token);

      // Set session state
      authSession.isLoggedIn = true;
      authSession.role = 'admin';
      authSession.user = data.admin;

      closeModal('adminAuthModal')
      showToast("System Override : Welcome Back, Admin." , "Success");

      const adminLink = document.getElementById('nav-admin-link');
      if(adminLink) {
        adminLink.style.display = 'block';
      }

      if (window.openAdminDashboard) {
        window.openAdminDashboard();
      }

      // Clear inputs
      document.getElementById('admin-email-input').value = '';
      document.getElementById('admin-password-input').value='';

    } else {
      showToast(`Access Denied: ${data.message}`, 'danger');
    }

  } catch(error) {
    console.error("Admin Login Error:", error);
    showToast('Failed to connect to server.', 'danger');
  }

}

export function handleLogout() {

  // Wipe local storage
  localStorage.removeItem('apex_token');
  localStorage.removeItem('apex_user');

  authSession = {
    isLoggedIn: false,
    role: null,
    user: null
  };

  document.getElementById('admin-lock-overlay').style.display = 'block';
  document.getElementById('admin-portal-box').style.display = 'none';

  // Make sure updateNavAuthUI is imported or available globally!
  if(typeof updateNavAuthUI === 'function') updateNavAuthUI();
  showToast('👋 Signed out successfully.', 'info');
}


// UPDATED: Razorpay Master Registration Flow
export async function handleRegistration() {
    // 1. Grab the values from the HTML inputs
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const password = document.getElementById('reg-password').value.trim();
    const planTier = document.getElementById('reg-tier').value || chosenPlan;

    // 2. Basic frontend validation
    if (!name || !email || !phone || !password) {
        showToast('Please fill out all required fields.', 'danger');
        return;
    }

    try {
        // STEP A: Ask Backend for a Razorpay Order ID based on the plan price
        // const orderRes = await fetch('https://apex-fitness-6g0g.onrender.com/api/payment/create-order', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ planTier: planTier })
        // });
        // const orderData = await orderRes.json();

        // if (!orderRes.ok) {
        //     showToast(`Payment Error: ${orderData.message}`, 'danger');
        //     return;
        // }

        // // STEP B: Configure the Razorpay Popup Window
        // const options = {
        //     key: "rzp_test_TUtJoRLEgeMSHH", 
        //     amount: orderData.amount,
        //     currency: "INR",
        //     name: "Apex Fitness Studio",
        //     description: `${planTier} Subscription`,
        //     order_id: orderData.order_id,
        //     theme: { color: "#ff5e14" },
        //     modal: {
        //       ondismiss: function() {
        //           showToast("Checkout cancelled.", "info");
        //       }
        //     },
        //     handler: async function (response) {
        //         // STEP C: THIS CODE ONLY RUNS IF THEY PAY SUCCESSFULLY!
        //         const paymentId = response.razorpay_payment_id;

        //         const newMemberData = {
        //             name: name,
        //             email: email,
        //             phone: phone,
        //             password: password,
        //             planTier: planTier,
        //             paymentId: paymentId // Sending the receipt to MongoDB
        //         };

        //         // Now we finally save them to the database
        //         const registerRes = await fetch('https://apex-fitness-6g0g.onrender.com/api/auth/register', {
        //             method: 'POST',
        //             headers: { 'Content-Type': 'application/json' },
        //             body: JSON.stringify(newMemberData)
        //         });

        //         const registerData = await registerRes.json();

        //         if (registerRes.ok) {
        //             closeModal('registerModal');
        //             showToast('Payment & Registration Successful! You can now log in.', 'success');
                    
        //             // Clear the form fields
        //             document.getElementById('reg-name').value = '';
        //             document.getElementById('reg-email').value = '';
        //             document.getElementById('reg-phone').value = '';
        //             document.getElementById('reg-password').value = '';
        //         } else {
        //             showToast(`Payment succeeded, but registration failed: ${registerData.message}`, 'danger');
        //         }
        //     }
        // };

        // // Open the Razorpay window
        // const rzp = new window.Razorpay(options);
        // rzp.open();

        // Commented Out Because My Razorpay Account Got deleted Which MEans My Test API Key Are Also Deleted So Can't Use Razorpay Gateway Method Any More 



    // BYPASS: Skip Razorpay entirely and create the data payload
          const newMemberData = {
              name: name,
              email: email,
              phone: phone,
              password: password,
              planTier: planTier,
              paymentId: "dev_bypass_account_closed" // Dummy ID so backend doesn't crash
          };

          // Send directly to backend
          const registerRes = await fetch('https://apex-fitness-6g0g.onrender.com/api/auth/register', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newMemberData)
          });

          const registerData = await registerRes.json();

          if (registerRes.ok) {
              showToast('Dev Registration Successful! You can now log in.', 'success');
              
              // 1. Close the modal (replace with your exact modal ID)
              closeModal('registerModal');

              // 2. Clear the form fields for the next time it opens
              
              document.getElementById('reg-name').value = '';
              document.getElementById('reg-email').value = '';
              document.getElementById('reg-phone').value = '';
              document.getElementById('reg-password').value = '';
          } else {
              showToast(`Registration failed: ${registerData.message}`, 'danger');
          }

    } catch (error) {
        console.error("Network Error:", error);
        showToast('Failed to connect to the backend.', 'danger');
    }
}

window.startCheckout = startCheckout;
window.handleRegistration = handleRegistration;
window.handleMemberLogin = handleMemberLogin;
window.handleAdminLogin = handleAdminLogin;

checkPersistedSession();