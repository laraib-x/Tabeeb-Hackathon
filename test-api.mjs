const response = await fetch("http://localhost:3000/api/chat", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    messages: [
      {
        role: "user",
        text: "Hello Muawin, reply in one sentence.",
      },
    ],
  }),
});

console.log("Status:", response.status);
console.log("Response:", await response.text());
