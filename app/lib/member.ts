import { createContext } from "react-router";

/** The signed-in member's address, set by the Worker once Access's token has checked out. */
export const memberContext = createContext<string>();
