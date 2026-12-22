import { User } from "../models/user";

export class DataResponse {
    Success: boolean;
    Message: string;
    /** Stable code of Message (UPPER_SNAKE); the client shows api.<MessageCode> when it has that text. */
    MessageCode?: string;
    MessageType: number;
    ResponseCode: number;
    Result: any;
  }

  export class ProfileMenuResponse {
    user: User;
    userMenus: any
  }