import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import logo from "../../images/logo/logo.png";
import { Button } from "react-bootstrap";
import { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./navbar.css";
import { ethers } from "ethers";

function NavBar() {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", ()=>{
        window.location.reload();
      });
    }

    return () => {
      if (window.ethereum && window.ethereum.removeListener) {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      }
    }
  });

  const handleAccountsChanged = (accounts) => {
    console.log("Accounts changed:", accounts);
    if (accounts.length === 0) {
      setAccount(null);
      setBalance(null);
    }
    else {
      setAccount(accounts[0]);
      fetchBalance(accounts[0]);
    }
  }

  const connectWallet = async () => {
    setError("");
    try{
      if (!window.ethereum) {
        setError("MetaMask is not installed. Please install it to use this app.");
        console.log("MetaMask is not installed");
        return;
      }
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const account = accounts[0];
      setAccount(account);
      await fetchBalance(account);
    } catch (err) {
      console.error(err);
      if (err.code === 4001) {
        setError("Connection request was rejected.");
      } else {
        setError("An error occurred during connection.");
      }
    }
  };

  const fetchBalance = async (accountChanged) => {
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const balance = await provider.getBalance(accountChanged);
      const etherString = ethers.utils.formatEther(balance);
      setBalance(etherString);
    } catch (err) {
      console.error("Error fetching balance:", err);
      setError("Failed to fetch balance.");
    }
  }

  const disconnectWallet = () => {
    setAccount(null);
    setBalance(null);
    setError("");
  }

  return (
    <Navbar expand="lg" className="py-3">
      <Container>
        <Navbar.Brand href="#" className="me-lg-5">
          <img className="logo" src={logo} alt="logo" />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="navbarScroll" />
        <Navbar.Collapse id="navbarScroll">
          <Nav className="me-auto my-2 my-lg-0" navbarScroll>
            <Nav.Link href="#action1">Marketplace</Nav.Link>
            <Nav.Link href="#action2" className="px-lg-3">
              About Us
            </Nav.Link>
            <Nav.Link href="#action3">Developers</Nav.Link>
          </Nav>
        </Navbar.Collapse>
        <div className="d-flex align-items-center order">
          <span className="line d-lg-inline-block d-none"></span>
          <i className="fa-regular fa-heart"></i>
            { account ? (
              <div className="d-flex align-items-center ms-3">
                <div className="me-3 text-end">
                  <small className="text-end me-3 text-white" style={{ lineHeight: "1.1" }}>
                    Connected
                  </small>
                  <div className="d-flex align-items-center justify-content-end">
                    <strong className="text-white me-2" style={{ lineHeight: "1.1" }}>
                      {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "-"}
                    </strong>
                    {account && (
                      <Button
                        variant="outline-light"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(account);
                        }}
                      >
                        <i className="bi bi-clipboard"></i>
                      </Button>
                    )}
                  </div>

                  {balance && (
                    <small className="d-block text-success mt-1">
                      {parseFloat(balance).toFixed(4)} ETH
                    </small>
                  )}
                </div>
                <Button
                  variant="danger"
                  className="btn-danger"
                  onClick={disconnectWallet}
                >
                  Disconnect
                </Button>
              </div>
              ) : (
                <Button
                variant="primary"
                className="btn-primary d-none d-lg-inline-block"
                onClick={connectWallet}
              >
                Connect Wallet
              </Button>
            )
          }
          
        </div>
      </Container>
    </Navbar>
  );
}

export default NavBar;
