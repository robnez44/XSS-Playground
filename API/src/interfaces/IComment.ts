import { Types } from "mongoose";

export interface IComment {
    _id: Types.ObjectId;
    roomId: string;
    author: string;
    catName: string;
    justification: string;
    created_at: Date;
}
