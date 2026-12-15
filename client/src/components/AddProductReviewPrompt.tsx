import { useState } from 'react';
import { Box, Button, Typography, Rating, TextField, Stack, DialogTitle, Dialog, DialogContent, DialogActions } from '@mui/material';
import ratingCat from '../assets/rating_cat.png'
import ImageUpload from './ImageUpload';

type ExperienceRatings = {
  battery: number;
  performance: number;
  screen: number;
};

type Props = {
    open: boolean;
    onClose: () => void;
    productName: string;
    productId: string;
    // trả về true nếu gửi thành công
    onSubmit: (productId: string, review: string, rating: number, images: File[]) => Promise<boolean>;
    isSending: boolean;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function AddProductReviewPrompt({ open, onClose, productName, productId, onSubmit, isSending }: Props) {
  const [overallRating, setOverallRating] = useState<number | null>(5);
  const [experienceRatings, setExperienceRatings] = useState<ExperienceRatings>({
    battery: 5,
    performance: 5,
    screen: 5,
  });
  const [content, setContent] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [ resetKey, setResetKey ] = useState(false);



  const hasInvalidImage = images.some((image) => !IMAGE_TYPES.includes(image.type) || image.size > MAX_IMAGE_BYTES);

  const handleSubmit = async () => {
    if (content.length < 15 || hasInvalidImage) return;
    // gửi lỗi thì giữ nguyên nội dung để người dùng thử lại
    const sent = await onSubmit(productId, content, overallRating || 1, images);
    if (!sent) return;
    setResetKey(true)
    setContent('');
    setImages([]);
  };

  const handleClose = () => {
    setOverallRating(5);
    setExperienceRatings({
      battery: 5,
      performance: 5,
      screen: 5,
    });
    setContent('');
    setImages([]);
    onClose();
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth sx={{ borderRadius: 5}}>
      <DialogTitle sx={{backgroundColor: '#f4f6f8'}}>Đánh giá & nhận xét</DialogTitle>
        <DialogContent>
          <Box p={3} maxWidth={500} mx="auto">
            <Box display={'flex'} alignItems={'center'}>
              <Box
                component={'img'}
                src={ratingCat}
              >
              </Box>
              <Typography>
                {productName}
              </Typography>
            </Box>
                <Typography mt={2} fontWeight={"bold"}>Đánh giá chung</Typography>
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  width={32 * 5} // hoặc 160, tuỳ fontSize của icon
                  mx="auto"
                >
                    <Rating
                        name="overall-rating"
                        value={overallRating}
                        onChange={(_, newValue) => setOverallRating(newValue)}
                        sx={{ gap: 6, transform: 'translateX(24px)' }}
                        max={5}
                        precision={1}
                        size='large'
                    />
                </Box>
                
            <Typography mt={2} fontWeight="bold">Theo trải nghiệm</Typography>
            <Stack direction="row" alignItems="center" mt={1}>
                <Typography flex={1}>Thời lượng pin</Typography>
                <Rating
                value={experienceRatings.battery}
                onChange={(_, val) =>
                    setExperienceRatings({ ...experienceRatings, battery: val || 0 })
                }
                />
            </Stack>
            <Stack direction="row" alignItems="center" mt={1}>
                <Typography flex={1}>Hiệu năng</Typography>
                <Rating
                value={experienceRatings.performance}
                onChange={(_, val) =>
                    setExperienceRatings({ ...experienceRatings, performance: val || 0 })
                }
                />
            </Stack>
            <Stack direction="row" alignItems="center" mt={1}>
                <Typography flex={1}>Màn hình</Typography>
                <Rating
                value={experienceRatings.screen}
                onChange={(_, val) =>
                    setExperienceRatings({ ...experienceRatings, screen: val || 0 })
                }
                />
            </Stack>
            <TextField
                fullWidth
                multiline
                rows={3}
                margin="normal"
                placeholder="Xin mời chia sẻ một số cảm nhận về sản phẩm (nhập tối thiểu 15 kí tự)"
                value={content}
                onChange={(e) => setContent(e.target.value)}
            />
            <ImageUpload onImagesChange={(images) => {
                const filesOnly = images.filter((img): img is File => img instanceof File);
                setImages(filesOnly);
              }} 
              maxImages={5} 
              onChangeResetkey={setResetKey}
              resetKey={resetKey}
              accept={IMAGE_TYPES.join(',')}
            />
            {hasInvalidImage && (
              <Typography variant="caption" color="error">
                Chỉ nhận ảnh JPG, PNG, WebP và mỗi ảnh tối đa 5MB.
              </Typography>
            )}
        </Box>
        </DialogContent>
        <DialogActions>
          <Button 
            variant="contained"
            sx={{ mt: 2, backgroundColor: 'white', color: '#333' }}
            onClick={handleClose} 
          >
              Đóng
          </Button>
          <Button 
              variant="contained"
              color="primary"
              sx={{ mt: 2 }}
              disabled={content.length < 15 || hasInvalidImage || isSending}
              onClick={handleSubmit}
          >
              {isSending ? 'Đang gửi...' : 'Gửi đánh giá'}
          </Button>
        </DialogActions>
    </Dialog>
  );
}