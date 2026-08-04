import React from "react";
import Box from "@mui/material/Box";
import SwipeableDrawer from "@mui/material/SwipeableDrawer";
import List from "@mui/material/List";
import Divider from "@mui/material/Divider";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import PeopleIcon from "@mui/icons-material/People";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { randomBytes } from "crypto";
import Link from "next/link";
import SecurityIcon from "@mui/icons-material/Security";
import CastForEducationIcon from "@mui/icons-material/CastForEducation";
import ListIcon from "@mui/icons-material/List";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
export default function SwipeableTemporaryDrawer({
  toggleDrawer,
  state,
}: {
  toggleDrawer: React.MouseEventHandler;
  state: boolean;
}) {
  //   const toggleDrawer = () => setState(!state);
  const links = [
    {
      id: randomBytes(5).toString("hex"),
      label: "Users",
      path: "/users",
      icon: <PeopleIcon />,
    },
    {
      id: randomBytes(5).toString("hex"),
      label: "Locations",
      path: "/locations/list",
      icon: <LocationOnIcon />,
    },
    {
      id: randomBytes(5).toString("hex"),
      label: "Roles",
      path: "/roles",
      icon: <SecurityIcon />,
    },
    {
      id: randomBytes(5).toString("hex"),
      label: "Convocations",
      path: "/convocations",
      icon: <CastForEducationIcon />,
    },
    {
      id: randomBytes(5).toString("hex"),
      label: "Students",
      path: "/students",
      icon: <AccountBoxIcon />,
    },
    {
      id: randomBytes(5).toString("hex"),
      label: "Cities",
      path: "/cities",
      icon: <LocationOnIcon />,
    },
    {
      id: randomBytes(5).toString("hex"),
      label: "Staff",
      path: "/staff/list",
      icon: <PeopleIcon />,
    },
    {
      id: randomBytes(5).toString("hex"),
      label: "Permissions",
      path: "/permission",
      icon: <ListIcon />,
    },
    {
      id: randomBytes(5).toString("hex"),
      label: "Generate Token",
      path: "/generate_token",
      icon: <ListIcon />,
    },
    {
      id: randomBytes(5).toString("hex"),
      label: "Issue Gown",
      path: "/issue_gown",
      icon: <ListIcon />,
    },
    {
      id: randomBytes(5).toString("hex"),
      label: "Collect Degree",
      path: "/collect_degree",
      icon: <ListIcon />,
    },
    {
      id: randomBytes(5).toString("hex"),
      label: "Return Gown",
      path: "/return_gown",
      icon: <ListIcon />,
    },
  ];

  const SideBarList = () => (
    <Box sx={{ width: 250 }} onClick={toggleDrawer}>
      <List>
        {links.map((link) => (
          <ListItem key={link.id} disablePadding>
            <ListItemButton LinkComponent={Link} href={link.path}>
              <ListItemIcon>{link.icon}</ListItemIcon>
              <ListItemText primary={link.label} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider />
    </Box>
  );

  return (
    <div>
      <React.Fragment>
        <SwipeableDrawer
          anchor={"left"}
          open={state}
          onClose={toggleDrawer}
          onOpen={toggleDrawer}
        >
          <SideBarList />
        </SwipeableDrawer>
      </React.Fragment>
    </div>
  );
}
