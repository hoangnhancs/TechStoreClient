import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithErrorHandling } from "./baseApi";
import { Review } from "../../lib/types";

export type CreateReviewInput = {
  productId: string;
  content: string;
  rating: number;
  images: File[];
};

// Gửi review bằng REST vì có file. Review mới vẫn được nhận realtime qua ReviewSignalRService.
export const reviewApi = createApi({
  reducerPath: "reviewApi",
  baseQuery: baseQueryWithErrorHandling,
  endpoints: (builder) => ({
    createReview: builder.mutation<Review, CreateReviewInput>({
      query: ({ productId, content, rating, images }) => {
        const formData = new FormData();
        formData.append("productId", productId);
        formData.append("content", content);
        formData.append("rating", rating.toString());
        images.forEach((image) => formData.append("images", image));
        return {
          url: "/review/create",
          method: "POST",
          body: formData,
        };
      },
    }),
  }),
});

export const { useCreateReviewMutation } = reviewApi;
