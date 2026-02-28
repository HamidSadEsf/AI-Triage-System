// Mock Data mimicking the Gemini AI Structured Output
const mockTickets = [
    {
        id: "T-10482",
        customer: {
            name: "Jane Doe",
            id: "C-89012",
            tier: "Premier"
        },
        subject: "Unauthorized Transaction",
        message: "Hello, I just received an alert for a $1,250 transaction on my checking account at 'Electronics Outlet'. I did not authorize this purchase. Please block my card immediately and start a dispute!",
        receivedTime: "2 mins ago",
        status: "New",
        aiAnalysis: {
            intent: "Fraud Dispute",
            urgency: "High",
            urgencyLevel: 3, // 3 High, 2 Medium, 1 Low
            confidence: 0.98,
            entities: {
                "Amount": "$1,250",
                "Merchant": "Electronics Outlet",
                "AccountType": "Checking",
                "ActionReq": "Block Card"
            },
            suggestedActions: [
                { label: "Assign to Fraud Dept.", primary: true, icon: "shield-alert" },
                { label: "Initiate Dispute", primary: false, icon: "file-text" },
                { label: "Temporarily Block Card", primary: false, icon: "credit-card" }
            ]
        }
    },
    {
        id: "T-10481",
        customer: {
            name: "John Smith",
            id: "C-44291",
            tier: "Standard"
        },
        subject: "Question about wire transfer fees",
        message: "Hi, I need to send a wire transfer to Europe next week. Can you tell me what the fees are for an international transfer? Does it depend on the amount?",
        receivedTime: "15 mins ago",
        status: "New",
        aiAnalysis: {
            intent: "Fee Inquiry",
            urgency: "Low",
            urgencyLevel: 1,
            confidence: 0.95,
            entities: {
                "ServiceType": "International Wire Transfer",
                "Destination": "Europe"
            },
            suggestedActions: [
                { label: "Send Auto-Reply (Fee Schedule)", primary: true, icon: "send" },
                { label: "Route to General Support", primary: false, icon: "users" }
            ]
        }
    },
    {
        id: "T-10480",
        customer: {
            name: "Emily Davis",
            id: "C-11048",
            tier: "Business"
        },
        subject: "Cannot access my online banking",
        message: "I've been trying to log in all morning, but it keeps saying my account is locked due to too many failed attempts. I need this fixed ASAP as I have payroll to run today!",
        receivedTime: "22 mins ago",
        status: "New",
        aiAnalysis: {
            intent: "Account Lockout",
            urgency: "High",
            urgencyLevel: 3,
            confidence: 0.99,
            entities: {
                "Issue": "Account Locked",
                "Reason": "Failed Attempts",
                "Impact": "Payroll"
            },
            suggestedActions: [
                { label: "Initiate Identity Verification", primary: true, icon: "user-check" },
                { label: "Send Password Reset Link", primary: false, icon: "mail" }
            ]
        }
    },
    {
        id: "T-10479",
        customer: {
            name: "Mark Lee",
            id: "C-99382",
            tier: "Standard"
        },
        subject: "Late fee waiver request",
        message: "I saw a $35 late fee on my credit card statement. I mailed the check on the 10th, so it should have been there on time. This is my first time being late in 5 years, can you please waive this?",
        receivedTime: "1 hr ago",
        status: "New",
        aiAnalysis: {
            intent: "Fee Waiver Request",
            urgency: "Medium",
            urgencyLevel: 2,
            confidence: 0.91,
            entities: {
                "FeeType": "Late Fee",
                "Amount": "$35",
                "AccountType": "Credit Card",
                "Condition": "First time in 5 years"
            },
            suggestedActions: [
                { label: "Approve One-Time Waiver", primary: true, icon: "check-circle" },
                { label: "Review Account History", primary: false, icon: "history" }
            ]
        }
    },
    {
        id: "T-10478",
        customer: {
            name: "Sarah Chen",
            id: "C-22584",
            tier: "Wealth Management"
        },
        subject: "New account opening",
        message: "I'd like to open a new joint savings account with my husband. What documents do we need to bring to the branch?",
        receivedTime: "2 hrs ago",
        status: "New",
        aiAnalysis: {
            intent: "Account Opening",
            urgency: "Low",
            urgencyLevel: 1,
            confidence: 0.97,
            entities: {
                "AccountType": "Joint Savings"
            },
            suggestedActions: [
                { label: "Send Document Checklist", primary: true, icon: "file-text" },
                { label: "Schedule Branch Appointment", primary: false, icon: "calendar" }
            ]
        }
    },
    {
        id: "T-10477",
        customer: {
            name: "Robert Taylor",
            id: "C-55120",
            tier: "Standard"
        },
        subject: "I think I was scammed",
        message: "I received a text message claiming to be from the bank about a suspicious charge. I clicked the link and entered my password, but now I think it was fake. Please help!",
        receivedTime: "2.5 hrs ago",
        status: "New",
        aiAnalysis: {
            intent: "Fraud Suspected",
            urgency: "High",
            urgencyLevel: 3,
            confidence: 0.99,
            entities: {
                "ThreatType": "Phishing",
                "ActionTarget": "Login Credentials"
            },
            suggestedActions: [
                { label: "Immediately Lock Account", primary: true, icon: "lock" },
                { label: "Route to Fraud Escalation", primary: false, icon: "shield-alert" }
            ]
        }
    },
    {
        id: "T-10476",
        customer: {
            name: "Alicia Gomez",
            id: "C-77412",
            tier: "Business"
        },
        subject: "Lost my corporate card",
        message: "I lost my wallet at the airport. It has my corporate credit card in it. Can you freeze it and send a replacement to my hotel in Chicago?",
        receivedTime: "3 hrs ago",
        status: "New",
        aiAnalysis: {
            intent: "Lost Card",
            urgency: "High",
            urgencyLevel: 3,
            confidence: 0.96,
            entities: {
                "CardType": "Corporate",
                "Location": "Chicago"
            },
            suggestedActions: [
                { label: "Freeze Card", primary: true, icon: "credit-card" },
                { label: "Initiate Replacement", primary: false, icon: "truck" }
            ]
        }
    },
    {
        id: "T-10475",
        customer: {
            name: "David Kim",
            id: "C-11200",
            tier: "Premier"
        },
        subject: "Disputing double charge",
        message: "I was charged twice for my coffee this morning at 'Morning Roast'. It's only $4.50 but I want it corrected.",
        receivedTime: "4 hrs ago",
        status: "New",
        aiAnalysis: {
            intent: "Charge Dispute",
            urgency: "Low",
            urgencyLevel: 1,
            confidence: 0.94,
            entities: {
                "Amount": "$4.50",
                "Merchant": "Morning Roast",
                "Issue": "Double Charge"
            },
            suggestedActions: [
                { label: "Auto-Process Micro Dispute", primary: true, icon: "zap" },
                { label: "Assign to Rep", primary: false, icon: "user" }
            ]
        }
    },
    {
        id: "T-10474",
        customer: {
            name: "Maria Rodriguez",
            id: "C-99014",
            tier: "Standard"
        },
        subject: "Zelle transfer not showing up",
        message: "My friend sent me $200 via Zelle 10 minutes ago but it's not showing in my account. Can you check if it's pending?",
        receivedTime: "5 hrs ago",
        status: "New",
        aiAnalysis: {
            intent: "Transfer Inquiry",
            urgency: "Medium",
            urgencyLevel: 2,
            confidence: 0.90,
            entities: {
                "TransferType": "Zelle",
                "Amount": "$200"
            },
            suggestedActions: [
                { label: "Check Pending Transfers", primary: true, icon: "refresh-cw" },
                { label: "Send Delay Auto-Reply", primary: false, icon: "clock" }
            ]
        }
    }
];
