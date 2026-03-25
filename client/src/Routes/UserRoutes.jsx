import UserLogin from "../Pages/UserLogin";
import UserRegister from "../Pages/UserRegister";
import { Route } from "react-router-dom";
import Home from "../Pages/Home";
import Election from "../Pages/Election";
import Navbar from "../Components/User/Navbar";
import ViewElection from "../Pages/ViewElection";
import ResultElection from "../Pages/ResultElection";
import ResultCandidate from "../Pages/ResultCandidate";
import Login from "../Pages/Login";

export const userRoutes = [
  <Route
    path="/"
    key="home"
    element={
      <>
        <Navbar />
        <Home />
      </>
    }
  />,
  <Route
    path="/login"
    key="login"
    element={
      <>
        <Navbar />
        <Login />
      </>
    }
  />,
  <Route path="/election" key="election">
    <Route
      index
      element={
        <>
          <Navbar />
          <Election />
        </>
      }
    />
    <Route
      path=":id"
      element={
        <>
          <Navbar />
          <ViewElection />
        </>
      }
    />
  </Route>,
  <Route path="/result" key="result">
    <Route
      index
      element={
        <>
          <Navbar />
          <ResultElection />
        </>
      }
    />
    <Route
      path=":id"
      element={
        <>
          <Navbar />
          <ResultCandidate />
        </>
      }
    />
  </Route>,
  <Route path="/user-login" key="user-login" element={<UserLogin />} />,
  <Route 
    path="/register" 
    key="register" 
    element={
      <>
        <Navbar />
        <UserRegister />
      </>
    } 
  />,
];
