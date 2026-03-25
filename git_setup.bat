@echo off
echo ========================================
echo    VoteChain Git Repository Setup
echo ========================================
echo.

echo Step 1: Initializing Git repository...
git init

echo.
echo Step 2: Adding remote origin...
git remote add origin https://github.com/jallaeswarsaikiran-tech/voteing.git

echo.
echo Step 3: Adding all files to staging...
git add .

echo.
echo Step 4: Creating initial commit...
git commit -m "Initial commit: VoteChain blockchain voting system

Features:
- Blockchain voting with Ethereum/Sepolia
- Face recognition authentication (OpenCV)
- Admin dashboard for election management
- Real-time results with tie detection
- MetaMask integration for secure transactions
- Multi-layer security (face + password)
- Responsive Material-UI design
- MongoDB database with user approval system

Tech Stack:
- Frontend: React.js, Material-UI, Web3
- Backend: Node.js, Express, MongoDB
- Blockchain: Solidity, Truffle, Ethereum
- Authentication: Python OpenCV face recognition
- Deployment: Sepolia testnet"

echo.
echo Step 5: Pushing to GitHub...
git branch -M main
git push -u origin main

echo.
echo ========================================
echo     Git setup completed successfully!
echo ========================================
echo.
echo Your VoteChain project has been pushed to:
echo https://github.com/jallaeswarsaikiran-tech/voteing
echo.
echo Next steps:
echo 1. Visit your GitHub repository
echo 2. Add collaborators if needed
echo 3. Set up branch protection rules
echo 4. Configure GitHub Actions (optional)
echo.
pause