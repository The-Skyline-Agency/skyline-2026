/** The contact popup. `talk` is the full form behind every "Let's talk"; `exit` is the short one for someone about to leave. */
export const lead = {
  looks: {
    talk: {
      tag: "Let's talk",
      title: "Tell Us Where You Want to Go",
      text: "A few details are enough to start. Someone from the crew will write back.",
      picture: "/media/popup-astronaut.webp",
      video: "/media/popup-astronaut.mp4",
      services: ["Branding", "Website", "Marketing", "Media production", "PR and reputation"],
      message: "Tell us about the project",
      submit: "Send it",
    },
    exit: {
      tag: "Before you go",
      title: "Leaving Orbit With a Question?",
      text: "Ask us anything about your website or your marketing. No brief needed.",
      picture: "/media/astronaut.webp",
      message: "What would you like to know?",
      submit: "Ask the crew",
    },
  },
  marketing: "Email me news and offers from Skyline. I can unsubscribe at any time.",
  sent: { title: "Message received", text: "Thank you. Someone from the crew will write back to you by email.", close: "Back to the site" },
};

/** Keep the list in step with what the site really stores. */
export const cookies = {
  title: "Cookies and privacy",
  text: "We would like to use analytics cookies to learn how people use this site. They only load if you accept.",
  list: {
    label: "What we store",
    items: [
      { name: "Your cookie choice", text: "saved in this browser for six months." },
      { name: "Contact popup", text: "whether you have seen it, until you close this tab." },
      { name: "Analytics", text: "none today. If we add it, it waits for your yes." },
    ],
  },
  accept: "Accept",
  decline: "Decline",
};
export const cookieSettings = "Cookie settings";
