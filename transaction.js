import crypto from "crypto";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

export const initiatePayment = async (req, res) => {
  try {
    const merchantTransactionId = "M" + Date.now();
    const { user_id, price, phone, name } = req.body;

    const data = {
      merchantId: 'M22CZ8M1MASIP',
      merchantTransactionId: merchantTransactionId,
      merchantUserId: `MUID${user_id}`,
      name,
      amount: price * 100, // Convert to paise
      redirectUrl: `http://localhost:3001/api/v1/status/${merchantTransactionId}`,
      redirectMode: "POST",
      mobileNumber: phone,
      paymentInstrument: {
        type: "PAY_PAGE",
      },
    };

    const payload = JSON.stringify(data);
    const payloadMain = Buffer.from(payload).toString("base64");
    const keyIndex = 2; // Assuming keyIndex is 2
    const stringToSign = payloadMain + "/pg/v1/pay" + '022dd4f6-b5ba-48b2-b491-2a93d506b12e';
    const sha256 = crypto.createHash("sha256").update(stringToSign).digest("hex");
    const checksum = `${sha256}###${keyIndex}`;

    const prodURL = "https://api.phonepe.com/apis/hermes/pg/v1/pay";

    const options = {
      method: "POST",
      url: prodURL,
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
      },
      data: {
        request: payloadMain,
      },
    };

    const response = await axios.request(options);

    if (response.data.success) {
      return res.redirect(response.data.data.instrumentResponse.redirectInfo.url);
    } else {
      return res.status(400).send({
        message: "Failed to initiate payment",
        success: false,
        details: response.data,
      });
    }
  } catch (error) {
    console.error("Error initiating payment:", error);
    return res.status(500).send({
      message: error.message,
      success: false,
    });
  }
};

export const checkPaymentStatus = async (req, res) => {
  try {
    const merchantTransactionId = req.params.txnId;
    const merchantId = process.env.MERCHANT_ID;
    const keyIndex = 2; // Assuming keyIndex is 2
    const stringToSign = `/pg/v1/status/${merchantId}/${merchantTransactionId}${process.env.SALT_KEY}`;
    const sha256 = crypto.createHash("sha256").update(stringToSign).digest("hex");
    const checksum = `${sha256}###${keyIndex}`;

    const options = {
      method: "GET",
      url: `https://api.phonepe.com/apis/hermes/pg/v1/status/${merchantId}/${merchantTransactionId}`,
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "X-VERIFY": checksum,
        "X-MERCHANT-ID": merchantId,
      },
    };

    const response = await axios.request(options);

    if (response.data.success) {
      console.log("Payment Success:", response.data);
      return res.status(200).send({ success: true, message: "Payment Success", data: response.data });
    } else {
      console.log("Payment Failure:", response.data);
      return res.status(400).send({ success: false, message: "Payment Failure", data: response.data });
    }
  } catch (error) {
    console.error("Error checking payment status:", error);
    return res.status(500).send({
      message: error.message,
      success: false,
    });
  }
};
