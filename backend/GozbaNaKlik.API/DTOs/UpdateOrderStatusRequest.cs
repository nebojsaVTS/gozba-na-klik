namespace GozbaNaKlik.API.DTOs
{
    public class UpdateOrderStatusRequest
    {
        public int OperatorUserId { get; set; }

        public string Status { get; set; } = string.Empty;
    }
}
