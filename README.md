# Blender Store - Full-Stack E-Commerce Platform

A complete e-commerce platform for digital assets built with React, AWS Lambda, DynamoDB, and Cognito authentication. Features user registration, shopping cart functionality, secure checkout, email notifications, and automated digital asset downloads.

## 🚀 Live Demo

**Frontend:** [store.dchun01.com](https://store.dchun01.com)

## 📋 Features

### Frontend (React)
- **Modern React SPA** with React Router for navigation
- **Responsive Design** with mobile-first approach
- **User Authentication** (sign up, sign in, password recovery)
- **Shopping Cart** with persistent storage
- **Product Catalog** with category filtering
- **Secure Checkout** process
- **Order History** and account management
- **Download Portal** for purchased digital assets

### Backend (AWS Serverless)
- **API Gateway** for RESTful endpoints
- **AWS Lambda** functions for business logic
- **DynamoDB** for data persistence
- **Amazon Cognito** for user authentication
- **Amazon SES** for email notifications
- **Amazon S3** for asset storage and delivery

### Key Functionalities
- User registration with email verification
- Secure user authentication and session management
- Product browsing and shopping cart management
- Stripe-ready checkout process
- Automated order confirmation emails
- Digital asset packaging and delivery
- Download link generation with expiration
- Order history and re-download capabilities

## 🛠️ Technology Stack

**Frontend:**
- React 18
- React Router
- Radix UI components
- Amazon Cognito Identity SDK
- Webpack for bundling

**Backend:**
- AWS Lambda (Python)
- Amazon API Gateway
- Amazon DynamoDB
- Amazon Cognito User Pools
- Amazon SES
- Amazon S3

**Infrastructure:**
- Serverless architecture
- RESTful API design
- JWT-based authentication

## 📦 Project Structure

```
├── src/
│   ├── components/          # Reusable React components
│   ├── pages/              # Page components
│   ├── context/            # React Context providers
│   ├── services/           # API service layers
│   └── styles/             # CSS stylesheets
├── public/                 # Static assets
└── dist/                   # Production build
```

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 16+
- AWS Account with appropriate permissions
- Domain name (optional)

### Configuration Files Needed

Create these files from the examples:

1. **src/config.json**
```json
{
    "API_URL": "https://your-api-gateway-id.execute-api.region.amazonaws.com/stage",
    "COGNITO": {
        "UserPoolId": "your-user-pool-id",
        "ClientId": "your-client-id"
    }
}
```

2. **.env**
```
REACT_APP_API_URL=https://your-api-gateway-id.execute-api.region.amazonaws.com/stage
```

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Development server:**
```bash
npm start
```

3. **Production build:**
```bash
npm run build
```

## 🏗️ AWS Infrastructure

### Required AWS Services
- **Cognito User Pool** for authentication
- **API Gateway** for REST endpoints
- **Lambda Functions** for:
  - Product catalog retrieval
  - Order processing
  - User management
  - Digital asset delivery
- **DynamoDB Tables** for:
  - Product inventory
  - Order records
  - User data
- **S3 Buckets** for:
  - Digital asset storage
  - Static website hosting
- **SES** for email notifications

### Lambda Functions (Not included in repo)
The following serverless functions power the backend:
- `get_products_lambda_function.py` - Product catalog
- `checkout_lambda_function.py` - Order processing
- `download_lambda_function.py` - Asset delivery
- And more...

## 🔒 Security Features

- **AWS Cognito** integration for secure authentication
- **JWT token** validation
- **CORS** properly configured
- **Environment variables** for sensitive data
- **Pre-signed S3 URLs** for secure downloads
- **Input validation** on all endpoints

## 🎨 Design System

- Custom CSS with design tokens
- Consistent color palette and typography
- Responsive breakpoints
- Accessible form components
- Loading states and error handling

## 📱 Responsive Design

Fully responsive design supporting:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

## 🚀 Deployment

The application is deployed as a static site on Amazon S3 with CloudFront CDN for global distribution.

## 🤝 Contributing

This is a portfolio project showcasing full-stack development skills with modern web technologies and AWS cloud services.

## 📄 License

This project is for portfolio demonstration purposes.

---

**Developer:** David Chun  
**Contact:** [GitHub Profile](https://github.com/yourusername)
