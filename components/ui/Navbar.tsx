import { Logout, Menu as MenuIcon } from "@mui/icons-material";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { Avatar, Divider, IconButton, ListItemIcon } from "@mui/material";
import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Link from "next/link";
import { useRouter } from "next/router";
import { signOut } from "next-auth/react";

const Navbar = () => {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const logoutHandler = () => {
    setAnchorEl(null);
    signOut();
  };

  return (
    <>
      {isSidebarOpen && (
        <Sidebar
          toggleDrawer={() => setIsSidebarOpen(!isSidebarOpen)}
          state={isSidebarOpen}
        />
      )}
      <header className="bg-blue-500 sticky top-0 left-0  py-2 w-full z-[1000]">
        <div className="flex items-center justify-start">
          <div className="container mx-auto p-0">
            <div className="flex font-bold text-white justify-between items-center h-full">
              <div className="flex space-x-4">
                <button
                  className=""
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                >
                  <MenuIcon className="text-white" />
                </button>
                <h1 className="text-xl text-white">QMS</h1>
              </div>
              <IconButton
                onClick={handleClick}
                //   size="small"
                //   sx={{ ml: 2 }}
                //   aria-controls={open ? "account-menu" : undefined}
                //   aria-haspopup="true"
                //   aria-expanded={open ? "true" : undefined}
              >
                <Avatar style={{ padding: 0, margin: 0 }}>AT</Avatar>
              </IconButton>

              {/* </Box> */}
              <Menu
                anchorEl={anchorEl}
                id="account-menu"
                open={open}
                onClose={handleClose}
                onClick={handleClose}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              >
                <MenuItem onClick={handleClose}>
                  <Link href={"/profile/edit"} className="w-full">
                    Profile
                  </Link>
                </MenuItem>
                <MenuItem onClick={handleClose}>
                  <Link href={"/profile/changePassword"}>Change Password</Link>
                </MenuItem>

                <Divider />

                <MenuItem onClick={logoutHandler}>
                  <ListItemIcon>
                    <Logout fontSize="small" />
                  </ListItemIcon>
                  Logout
                </MenuItem>
              </Menu>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Navbar;
