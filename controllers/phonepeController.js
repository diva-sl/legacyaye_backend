import crypto from "crypto";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

// export const initiatePayment = async (req, res) => {
//   try {
//     const merchantTransactionId = "M" + Date.now();
//     const { user_id, price, phone, name } = req.body;

//     const data = {
//       merchantId: process.env.MERCHANT_ID,  
//       merchantTransactionId: merchantTransactionId,
//       merchantUserId: `MUID${user_id}`,
//       name,
//       amount: price * 100, 
//       redirectUrl: `https://legacyaye.com/status/${merchantTransactionId}`,  
//       redirectMode: "POST",
//       mobileNumber: phone,
//       paymentInstrument: {
//         type: "PAY_PAGE",  
//       },
//     };

//     const payload = JSON.stringify(data);
//     const payloadMain = Buffer.from(payload).toString("base64");
//     const keyIndex = 1;  
//     const stringToSign = payloadMain + "/pg/v1/pay" + process.env.SAKL;  
//     const sha256 = crypto.createHash("sha256").update(stringToSign).digest("hex");
//     const checksum = `${sha256}###${keyIndex}`;

//     const prodURL = "https://api.phonepe.com/apis/hermes/pg/v1/pay";

//     const options = {
//       method: "POST",
//       url: prodURL,
//       headers: {
//         accept: "application/json",
//         "Content-Type": "application/json",
//         "X-VERIFY": checksum,
//       },
//       data: {
//         request: payloadMain,
//       },
//     };

//     const response = await axios.request(options);

//     if (response.status === 200 && response.data.success) {
//       return res.status(200).send({
//         success: true,
//         redirectUrl: response.data.data.instrumentResponse.redirectInfo.url,
//       });
//     } else {
//       return res.status(400).send({
//         success: false,
//         message: response.data.message || "Failed to initiate payment",
//       });
//     }
//   } catch (error) {
//     console.error("Error initiating payment:", error);
//     return res.status(500).send({
//       message: error.message,
//       success: false,
//     });
//   }
// };
export const initiatePayment = async ({ user_id, price, phone, name }) => {
  try {
    // Generate a unique transaction ID
    const merchantTransactionId = "M" + Date.now();

    // Construct the payment payload
    const data = {
      merchantId: process.env.MERCHANT_ID, // Merchant ID from PhonePe
      merchantTransactionId: merchantTransactionId, // Unique transaction ID
      merchantUserId: `MUID${user_id}`, // Unique user ID for merchant
      name, // Name of the user making the payment
      amount: price * 100, // Amount in smallest currency unit (e.g., paise for INR)
      redirectUrl: `${process.env.REDIRECT_URL}/${merchantTransactionId}`, // Callback URL after payment
      redirectMode: "POST", // Mode of redirection after payment
      mobileNumber: phone, // User's mobile number
      paymentInstrument: {
        type: "PAY_PAGE", // Type of payment page
      },
    };

    // Convert the payload to Base64
    const payload = JSON.stringify(data);
    const payloadBase64 = Buffer.from(payload).toString("base64");

    // Generate checksum for API request
    const stringToSign = payloadBase64 + "/pg/v1/pay" + process.env.SALT_KEY;
    const sha256 = crypto.createHash("sha256").update(stringToSign).digest("hex");
    const checksum = `${sha256}###1`; // Key index assumed as 1

    // Define PhonePe API URL (Production/Test)
    const apiURL =
      process.env.NODE_ENV === "production"
        ? "https://api.phonepe.com/apis/hermes/pg/v1/pay"
        : "https://api.phonepe.com/apis/hermes/pg/v1/pay";

    // API Request Options
    const options = {
      method: "POST",
      url: apiURL,
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
      },
      data: {
        request: payloadBase64,
      },
    };

    // Send the API request to PhonePe
    const response = await axios.request(options);

    // Handle PhonePe API response
    if (response.status === 200 && response.data.success) {
      return {
        success: true,
        redirectUrl: response.data.data.instrumentResponse.redirectInfo.url,
        transactionId: merchantTransactionId,
      };
    } else {
      return {
        success: false,
        message: response.data.message || "Failed to initiate payment",
      };
    }
  } catch (error) {
    console.error("Error initiating payment:", error.message);
    return {
      success: false,
      message: "Internal server error while initiating payment",
    };
  }
};
export const checkPaymentStatus = async (txnId) => {
  try {
    const merchantId = process.env.MERCHANT_ID;
    const keyIndex = 1;  
    const stringToSign = `/pg/v1/status/${merchantId}/${txnId}${process.env.SALT_KEY}`;
    const sha256 = crypto.createHash("sha256").update(stringToSign).digest("hex");
    const checksum = `${sha256}###${keyIndex}`;

    const url = `https://api.phonepe.com/apis/hermes/pg/v1/status/${merchantId}/${txnId}`;

    const options = {
      method: "GET",
      url: url,
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
        "X-MERCHANT-ID": merchantId,
      },
    };

    const response = await axios.request(options);

    if (  response.data.success) {
      if (response.data.code === "PAYMENT_SUCCESS") {
        return {
          success: true,
          message: "Payment verified successfully",
          data: response.data,
        };
      } else {
        return {
          success: false,
          message: "Payment verification failed",
          data: response.data,
        };
      }
    } else {
      return {
        success: false,
        message: response.data.message || "Failed to verify payment",
        data: response.data,
      };
    }
  } catch (error) {
    console.error("Error checking payment status:", error.message);
    return {
      success: false,
      message: "Internal server error while verifying payment",
      data: null,
    };
  }
};
