# 🗳️ VoteChain - Blockchain Voting System

A secure, decentralized voting system built with blockchain technology and face recognition authentication.

## 🚀 Features

- **🔐 Blockchain Security**: Immutable vote storage on Ethereum Sepolia testnet
- **👤 Face Recognition**: OpenCV-based biometric authentication
- **🏛️ Admin Dashboard**: Complete election management system
- **📊 Real-time Results**: Live vote counting with tie detection
- **🔒 Multi-layer Security**: Face recognition + password confirmation
- **📱 Responsive UI**: Modern Material-UI design
- **🌐 MetaMask Integration**: Secure wallet-based transactions

## 🏗️ Architecture

```
Frontend (React) ↔ Backend (Node.js) ↔ MongoDB
       ↓                    ↓
   MetaMask            Face Recognition
       ↓                 (Python/OpenCV)
Ethereum Blockchain
```

## 📋 Prerequisites

- Node.js (v16+)
- Python (v3.8+)
- MongoDB
- MetaMask Browser Extension
- Camera (for face recognition)

## 🛠️ Installation

### 1. Clone Repository
```bash
git clone https://github.com/jallaeswarsaikiran-tech/voteing.git
cd voteing
```

### 2. Install Dependencies

#### Backend
```bash
cd server
npm install
```

#### Frontend
```bash
cd client
npm install
```

#### Smart Contract
```bash
cd smart_contract
npm install
```

### 3. Environment Setup

#### Server (.env)
```env
MONGO_URL=mongodb://localhost:27017/votechain
PORT=1322
EMAIL=your-email@gmail.com
EMAILPASSWORD=your-app-password
```

#### Smart Contract (.env)
```env
MNEMONIC=your-wallet-mnemonic
INFURA_KEY=your-infura-project-id
```

### 4. Python Dependencies
```bash
# Create virtual environment
python -m venv venv_face
venv_face\Scripts\activate  # Windows
# source venv_face/bin/activate  # Linux/Mac

# Install packages
pip install opencv-python numpy
```

### 5. Database Setup
```bash
# Start MongoDB
mongod

# Create database (automatic on first run)
```

## 🚀 Running the Application

### 1. Start Backend Server
```bash
cd server
npm start
# Server runs on http://localhost:1322
```

### 2. Start Frontend
```bash
cd client
npm start
# Client runs on http://localhost:3000
```

### 3. Deploy Smart Contract
```bash
cd smart_contract
truffle migrate --network sepolia
```

## 📱 Usage

### For Voters
1. **Register**: Create account with face photo
2. **Wait for Approval**: Admin must approve registration
3. **Vote**: Use face recognition + password to cast vote
4. **Verify**: Receive blockchain receipt

### For Administrators
1. **Login**: Use admin credentials (admin@gmail.com / admin123)
2. **Manage Users**: Approve/reject registrations
3. **Create Elections**: Add candidates and set phases
4. **Monitor Results**: View real-time vote counts

## 🔧 Configuration

### MetaMask Setup
1. Install MetaMask extension
2. Add Sepolia Test Network:
   - Network Name: Sepolia Test Network
   - RPC URL: https://sepolia.infura.io/v3/YOUR_KEY
   - Chain ID: 11155111
   - Currency: ETH
3. Get test ETH from [Sepolia Faucet](https://sepoliafaucet.com/)

### Face Recognition Setup
1. Add user photos to `server/Faces/`
2. Name format: `username.jpg`
3. Ensure good lighting and clear face visibility

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/op` - Face recognition

### Elections
- `GET /api/auth/elections` - Get all elections
- `POST /api/auth/election/register` - Create election
- `PUT /api/auth/phase/:id` - Update election phase

### Candidates
- `GET /api/auth/candidates` - Get all candidates
- `POST /api/auth/candidate/register` - Add candidate

### Admin
- `GET /api/auth/users/pending` - Get pending approvals
- `PUT /api/auth/user/approve/:id` - Approve user

## 🔒 Security Features

- **Face Recognition**: OpenCV-based biometric authentication
- **Blockchain Immutability**: Votes cannot be altered once recorded
- **Duplicate Prevention**: Smart contract prevents double voting
- **Admin Approval**: Multi-step user verification process
- **Network Validation**: Ensures correct blockchain network
- **Input Validation**: Comprehensive data sanitization

## 🧪 Testing

### Run Tests
```bash
# Backend tests
cd server
npm test

# Smart contract tests
cd smart_contract
truffle test

# Frontend tests
cd client
npm test
```

### Manual Testing
1. Register test users
2. Add test candidates
3. Create test election
4. Test voting flow
5. Verify blockchain transactions

## 📁 Project Structure

```
voteing/
├── client/                 # React frontend
│   ├── src/
│   │   ├── Components/     # UI components
│   │   ├── Pages/          # Page components
│   │   ├── context/        # React context
│   │   └── utils/          # Utilities
├── server/                 # Node.js backend
│   ├── Controller/         # API controllers
│   ├── Models/             # Database models
│   ├── Routes/             # API routes
│   ├── Faces/              # Face recognition images
│   └── uploads/            # Uploaded files
├── smart_contract/         # Blockchain
│   ├── contracts/          # Solidity contracts
│   ├── migrations/         # Deployment scripts
│   └── build/              # Compiled contracts
└── docs/                   # Documentation
```

## 🐛 Troubleshooting

### Common Issues

**Face Recognition Not Working**
- Check camera permissions
- Verify Python dependencies
- Ensure face images exist in `server/Faces/`

**MetaMask Connection Failed**
- Switch to Sepolia network
- Check wallet connection
- Verify contract deployment

**Server Connection Error**
- Check if MongoDB is running
- Verify environment variables
- Ensure ports are not blocked

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Jalla Eswar Sai Kiran** - *Initial work* - [GitHub](https://github.com/jallaeswarsaikiran-tech)

## 🙏 Acknowledgments

- OpenCV community for face recognition libraries
- Ethereum Foundation for blockchain infrastructure
- Material-UI team for React components
- MongoDB team for database solutions

## 📞 Support

For support, email: jalla.eswar.sai.kiran@gmail or create an issue on GitHub.

---

**⚠️ Disclaimer**: This is a demonstration project. For production use, implement additional security measures and conduct thorough security audits.
